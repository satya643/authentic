const helmet = require('helmet');
const express = require('express');

const securityHeaders = helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
});

const corsOptions = (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
};

const jsonMiddleware = express.json({ limit: '10mb' });
const urlEncodedMiddleware = express.urlencoded({ limit: '10mb', extended: true });

module.exports = {
  securityHeaders,
  corsOptions,
  jsonMiddleware,
  urlEncodedMiddleware
};
