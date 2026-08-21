function Navbar() {
  return (
    <nav className="sticky top-0 z-[1000] h-[70px] w-full border-b-[5px] border-[#1d63ef] bg-white">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between px-6">
        
        {/* Logo */}
        <div className="flex items-center gap-2.5 whitespace-nowrap text-xl font-bold text-gray-900">
          <span className="text-2xl">🚨</span>
          <span>
            Disaster<span className="text-red-600">Response</span>
          </span>
        </div>

        {/* Navigation Links */}
        <div className="flex items-center gap-7">
          <a
            href="#search"
            className="text-[15px] font-medium text-gray-600 transition-colors duration-200 ease-in-out hover:text-red-600 no-underline"
          >
            Search
          </a>
          <a
            href="#incidents"
            className="text-[15px] font-medium text-gray-600 transition-colors duration-200 ease-in-out hover:text-red-600 no-underline"
          >
            Incidents
          </a>
          <a
            href="#notification"
            className="text-[15px] font-medium text-gray-600 transition-colors duration-200 ease-in-out hover:text-red-600 no-underline"
          >
            Notification
          </a>
          <a
            href="#responder"
            className="text-[15px] font-medium text-gray-600 transition-colors duration-200 ease-in-out hover:text-red-600 no-underline"
          >
            Responder
          </a>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3.5">
          <button className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border-none bg-gray-100 text-[17px] hover:bg-gray-200">
            🔔
          </button>

          <button className="cursor-pointer rounded-lg border-none bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-red-700">
            Emergency
          </button>

          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-900 font-semibold text-white">
              A
            </div>
            <span>Admin</span>
          </div>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;