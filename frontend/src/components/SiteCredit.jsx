import React from "react";

const SiteCredit = ({ className = "" }) => {
  return (
    <div className={`${className}`}>
      <div className="inline-flex items-center gap-3 rounded-full px-5 py-2.5 border border-white/80 bg-white/50 backdrop-blur-md shadow-sm hover:shadow-md hover:bg-white/70 transition-all duration-300">
        <a
          href="https://fabulousmedia.in"
          target="_blank"
          rel="noopener noreferrer"
          className="opacity-90 hover:opacity-100 transition-opacity flex items-center justify-center hover:scale-110 transition-transform"
          aria-label="FabulousMedia"
        >
          <img
            src="https://play.fabulousmedia.in/sitecredit/images/fabulousmedia.svg"
            alt="FabulousMedia"
            className="h-4 w-auto"
            loading="lazy"
          />
        </a>
        <div className="h-4 w-px bg-gray-200 transition-colors duration-300"></div>
        <a
          href="https://gocommercially.com"
          target="_blank"
          rel="noopener noreferrer"
          className="opacity-90 hover:opacity-100 transition-opacity flex items-center justify-center hover:scale-110 transition-transform"
          aria-label="GoCommercially"
        >
          <img
            src="https://play.fabulousmedia.in/sitecredit/images/gocommercially.svg"
            alt="GoCommercially"
            className="h-4 w-auto"
            loading="lazy"
          />
        </a>
      </div>
    </div>
  );
};

export default SiteCredit;
