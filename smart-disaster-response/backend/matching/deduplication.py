import re
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
from collections import defaultdict


# ==================================================
# 1. URL NORMALIZATION
# ==================================================

TRACKING_PARAMETERS = {
    "fbclid",
    "gclid",
    "dclid",
    "mc_cid",
    "mc_eid",
    "ref",
    "ref_src"
}


def normalize_url(url):

    if not isinstance(url, str) or not url.strip():
        return None

    try:
        parsed = urlsplit(url.strip())

        hostname = (parsed.hostname or "").lower()

        if not hostname:
            return None

        if hostname.startswith("www."):
            hostname = hostname[4:]

        path = re.sub(r"/+", "/", parsed.path)

        if path != "/":
            path = path.rstrip("/")

        query_parameters = []

        for key, value in parse_qsl(
            parsed.query,
            keep_blank_values=True
        ):

            key_lower = key.lower()

            if key_lower.startswith("utm_"):
                continue

            if key_lower in TRACKING_PARAMETERS:
                continue

            query_parameters.append((key, value))

        query_parameters.sort()

        normalized_query = urlencode(query_parameters)

        return urlunsplit((
            "https",
            hostname,
            path,
            normalized_query,
            ""
        ))

    except ValueError:
        return None


# ==================================================
# 2. TITLE NORMALIZATION
# ==================================================

def normalize_title(title):

    if not isinstance(title, str):
        return ""

    title = title.casefold()

    title = re.sub(r"[^\w\s]", " ", title)

    return " ".join(title.split())


# ==================================================
# 3. DUPLICATE DETECTION
# ==================================================

def get_stable_article_key(url):
    """
    Identify possible URL aliases using explicit article IDs.

    Only compare IDs within the same hostname.
    """

    normalized = normalize_url(url)

    if not normalized:
        return None

    parsed = urlsplit(normalized)

    last_segment = parsed.path.rstrip("/").split("/")[-1]

    match = re.fullmatch(
        r"(live|article|story|news)[-_]([0-9]{5,})(?:\.html)?",
        last_segment,
        flags=re.IGNORECASE
    )

    if not match:
        return None

    return (
        parsed.hostname,
        match.group(1).lower(),
        match.group(2),
        parsed.query
    )


def detect_duplicate_articles(articles):

    url_index = {}
    title_index = {}
    article_id_index = {}

    results = []

    confirmed_duplicates = 0
    possible_duplicates = 0

    for index, article in enumerate(articles, start=1):

        url = article.get("url")
        title = article.get("title")

        normalized_url = normalize_url(url)
        normalized_title = normalize_title(title)
        article_key = get_stable_article_key(url)

        duplicate_status = "unique"
        duplicate_of = None
        reason = "No duplicate detected."

        previous_url = url_index.get(normalized_url)
        previous_title = title_index.get(normalized_title)
        previous_article_id = article_id_index.get(article_key)

        # Confirmed URL duplicate
        if previous_url is not None:

            duplicate_status = "confirmed_duplicate"
            duplicate_of = previous_url

            reason = (
                "Same normalized URL as an earlier article."
            )

            confirmed_duplicates += 1

        # Possible alias of an existing article
        elif previous_article_id is not None:

            duplicate_status = "possible_duplicate"
            duplicate_of = previous_article_id

            reason = (
                "Same publisher hostname and stable article ID."
            )

            possible_duplicates += 1

        # Possible syndicated or copied article
        elif previous_title is not None:

            duplicate_status = "possible_duplicate"
            duplicate_of = previous_title

            reason = (
                "Identical normalized headline under "
                "a different URL."
            )

            possible_duplicates += 1

        # Register all available identifiers
        if normalized_url:
            url_index.setdefault(normalized_url, index)

        if normalized_title:
            title_index.setdefault(normalized_title, index)

        if article_key:
            article_id_index.setdefault(article_key, index)

        results.append({
            "article_index": index,
            "title": title,
            "source": article.get("source"),
            "normalized_url": normalized_url,
            "duplicate_status": duplicate_status,
            "duplicate_of": duplicate_of,
            "reason": reason
        })

    return {
        "total_articles": len(articles),

        "confirmed_duplicate_count": confirmed_duplicates,

        "possible_duplicate_count": possible_duplicates,

        "articles_without_confirmed_url_duplicates": (
            len(articles) - confirmed_duplicates
        ),

        "articles": results
    }