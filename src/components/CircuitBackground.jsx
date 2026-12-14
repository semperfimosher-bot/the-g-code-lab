
export default function CircuitBackground() {
  return (
    <div className="circuit-background" aria-hidden="true">
      <svg
        viewBox="0 0 1213 403"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="background" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#02082D" />
            <stop offset="35%" stopColor="#06104D" />
            <stop offset="70%" stopColor="#071D75" />
            <stop offset="100%" stopColor="#092DAA" />
          </linearGradient>

          <radialGradient id="rightGlow">
            <stop offset="0%" stopColor="#075AFF" stopOpacity=".55" />
            <stop offset="55%" stopColor="#063DCE" stopOpacity=".2" />
            <stop offset="100%" stopColor="#063DCE" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="traces" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#06318D" stopOpacity=".25" />
            <stop offset="45%" stopColor="#0754CF" stopOpacity=".55" />
            <stop offset="80%" stopColor="#087BFF" stopOpacity=".9" />
            <stop offset="100%" stopColor="#16C5FF" />
          </linearGradient>

          <linearGradient id="highlights" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#087BFF" stopOpacity="0" />
            <stop offset="35%" stopColor="#087BFF" stopOpacity=".3" />
            <stop offset="75%" stopColor="#16A9FF" stopOpacity=".8" />
            <stop offset="100%" stopColor="#8DEBFF" />
          </linearGradient>

          <filter id="lineGlow" x="-50%" y="-100%" width="200%" height="300%">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>

          <filter id="endpointGlow" x="-200%" y="-200%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="8" />
          </filter>

          <filter id="fineGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="1.5" />
          </filter>
        </defs>

        {/* Background */}
        <rect width="1213" height="403" fill="url(#background)" />

        <ellipse
          cx="1050"
          cy="185"
          rx="420"
          ry="290"
          fill="url(#rightGlow)"
        />

        {/* Soft light beneath the circuit paths */}
        <g
          fill="none"
          stroke="#087BFF"
          strokeWidth="7"
          opacity=".17"
          filter="url(#lineGlow)"
        >
          <path d="M0 35 H252 Q278 35 298 58 L350 112 Q373 135 411 135 H560 Q615 135 646 160 L678 181 Q703 199 744 199 H1000" />
          <path d="M0 190 H1058" />
          <path d="M0 250 H175 Q210 250 234 278 L258 303 Q280 325 320 325 H600 Q648 325 680 288 L736 247 Q761 226 800 226 H970" />
          <path d="M0 320 H310 Q350 320 378 294 L405 267 Q425 247 466 247 H620" />
        </g>

        {/* Main circuit traces */}
        <g
          fill="none"
          stroke="url(#traces)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Upper circuit */}
          <path d="M0 26 H251 Q278 26 300 50 L350 105 Q373 128 410 128 H555 Q612 128 642 153 L679 177 Q703 193 744 193 H1002" />
          <path d="M0 34 H249 Q274 34 294 56 L344 111 Q367 135 406 135 H557 Q610 135 650 164 L682 185 Q707 200 745 200 H1002" />
          <path d="M0 42 H245 Q270 42 288 62 L338 118 Q360 143 402 143 H550" />

          {/* Upper-left horizontal traces */}
          <path d="M0 131 H150" />
          <path d="M0 139 H150" />
          <path d="M0 147 H150" />

          {/* Long middle traces */}
          <path d="M0 184 H1058" />
          <path d="M0 190 H1058" />
          <path d="M0 197 H1058" />
          <path d="M180 205 H970" />
          <path d="M300 215 H880" />

          {/* Lower circuit with central bend */}
          <path d="M0 192 H155 Q195 192 217 220 L245 253 Q265 277 302 277 H590 Q630 277 658 248 L714 195 Q739 174 779 174 H970" />
          <path d="M0 201 H153 Q192 201 210 228 L238 262 Q260 287 299 287 H590 Q634 287 665 257 L722 207 Q745 184 783 184 H970" />
          <path d="M0 211 H150 Q187 211 204 236 L231 271 Q254 298 296 298 H585 Q635 298 673 264 L730 218 Q753 195 790 195 H970" />

          {/* Lower-left parallel traces */}
          <path d="M0 319 H303 Q345 319 375 290 L403 262 Q425 241 466 241 H620" />
          <path d="M0 326 H304 Q347 326 381 299 L410 272 Q430 251 470 251 H620" />
          <path d="M0 334 H300 Q342 334 386 308 L418 281" />

          {/* Bottom circuit */}
          <path d="M90 354 H291 Q326 354 350 333 L375 309" />
          <path d="M90 363 H290 Q328 363 357 341 L381 317" />
        </g>

        {/* Fine bright edges on selected traces */}
        <g
          fill="none"
          stroke="url(#highlights)"
          strokeWidth="1.1"
          strokeLinecap="round"
        >
          <path d="M0 34 H249 Q274 34 294 56 L344 111 Q367 135 406 135 H557 Q610 135 650 164 L682 185 Q707 200 745 200 H1002" />
          <path d="M0 190 H1058" />
          <path d="M0 201 H153 Q192 201 210 228 L238 262 Q260 287 299 287 H590 Q634 287 665 257 L722 207 Q745 184 783 184 H970" />
          <path d="M0 326 H304 Q347 326 381 299 L410 272" />
          <path d="M90 363 H290 Q328 363 357 341 L381 317" />
        </g>

        {/* Three original-style illuminated endpoints */}
        <g>
          <circle cx="1002" cy="138" r="17" fill="#087BFF" opacity=".5" filter="url(#endpointGlow)" />
          <circle cx="1002" cy="138" r="7" fill="#16AFFF" opacity=".7" filter="url(#fineGlow)" />
          <circle cx="1002" cy="138" r="3.5" fill="#D5FAFF" />

          <circle cx="1058" cy="190" r="19" fill="#087BFF" opacity=".55" filter="url(#endpointGlow)" />
          <circle cx="1058" cy="190" r="8" fill="#16AFFF" opacity=".8" filter="url(#fineGlow)" />
          <circle cx="1058" cy="190" r="4" fill="#E0FCFF" />

          <circle cx="970" cy="247" r="13" fill="#087BFF" opacity=".45" filter="url(#endpointGlow)" />
          <circle cx="970" cy="247" r="6" fill="#16AFFF" opacity=".8" filter="url(#fineGlow)" />
          <circle cx="970" cy="247" r="3" fill="#D5FAFF" />
        </g>
      </svg>
    </div>
  );
}
