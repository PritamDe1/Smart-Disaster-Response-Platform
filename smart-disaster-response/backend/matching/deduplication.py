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

def detect_duplicate_articles(articles):

    url_index = {}
    title_index = {}

    results = []

    confirmed_duplicates = 0
    possible_duplicates = 0

    for index, article in enumerate(articles, start=1):

        url = article.get("url")
        title = article.get("title")

        normalized_url = normalize_url(url)
        normalized_title = normalize_title(title)

        duplicate_status = "unique"
        duplicate_of = None
        reason = "No duplicate detected."

        # ------------------------------------------
        # 1. Check URL duplication first
        # ------------------------------------------

        previous_url_article = (
            url_index.get(normalized_url)
            if normalized_url else None
        )

        if previous_url_article is not None:

            duplicate_status = "confirmed_duplicate"

            duplicate_of = previous_url_article

            reason = (
                "Same normalized URL as an earlier article."
            )

            confirmed_duplicates += 1

        # ------------------------------------------
        # 2. Check identical headlines
        # ------------------------------------------

        else:

            previous_title_article = (
                title_index.get(normalized_title)
                if normalized_title else None
            )

            if previous_title_article is not None:

                duplicate_status = "possible_duplicate"

                duplicate_of = previous_title_article

                reason = (
                    "Identical normalized headline found "
                    "under a different URL. Further inspection "
                    "is needed."
                )

                possible_duplicates += 1

        # ------------------------------------------
        # 3. IMPORTANT: Always register URLs
        # and titles, even for possible duplicates.
        # ------------------------------------------

        if normalized_url:
            url_index.setdefault(normalized_url, index)

        if normalized_title:
            title_index.setdefault(normalized_title, index)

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