const index = require('../controllers/index.server.controller');

module.exports = function (app) {
    app.post('/train', index.trainModel);
    app.post('/predict', index.predict);
};