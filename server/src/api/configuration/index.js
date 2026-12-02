const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");


module.exports = (app)=>{

    app.use(helmet({
        crossOriginResourcePolicy: false,

    }));
    
    // app.use(cors());
    // Adding headers for cors policy
    
    // CORS: ORIGIN may be a comma separated allow-list, e.g.
    //   ORIGIN=https://my-portal.vercel.app,http://localhost:5000
    // Wildcards are supported for preview deployments: https://*.vercel.app
    // The request's own origin is echoed back when it matches (required because
    // credentials are enabled, where "*" is not allowed by browsers).
    const allowed = (process.env.ORIGIN || "").split(",").map((o) => o.trim().replace(/\/$/, "")).filter(Boolean);
    const isAllowed = (origin) => allowed.some((a) => {
        if (a === origin) return true;
        if (!a.includes("*")) return false;
        const re = new RegExp("^" + a.split("*").map((x) => x.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^.]+(?:-[^.]+)*") + "$");
        return re.test(origin);
    });

    app.use(function (req, res, next) {
        const origin = req.headers.origin;
        if (origin && isAllowed(origin)) {
            res.setHeader('Access-Control-Allow-Origin', origin);
            res.setHeader('Vary', 'Origin');
            res.setHeader('Access-Control-Allow-Credentials', 'true');
        }
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
        res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,Content-Type,Authorization,Accept,filename');
        // answer preflight here so it never depends on a route existing for OPTIONS
        if (req.method === 'OPTIONS') return res.sendStatus(204);
        next();
    });
    app.use(bodyParser.json());
    app.use(bodyParser.urlencoded({extended: true}));
    app.use(cookieParser())
    //dev
    if(process.env.NODE_ENV === 'dev'){
        app.use(morgan('dev'))
    }
}
