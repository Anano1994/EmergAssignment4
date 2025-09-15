const tf = require('@tensorflow/tfjs');
require('@tensorflow/tfjs-node');
const iris = require('../../iris.json');

let model;

exports.trainModel = async function (req, res) {
    const { epochs, learningRate } = req.body;

    if (!epochs || !learningRate) {
        return res.status(400).json({ error: 'Epochs and learning rate are required' });
    }

    const trainingData = tf.tensor2d(iris.map(item => [
        item.sepal_length,
        item.sepal_width,
        item.petal_length,
        item.petal_width
    ]));

    const outputData = tf.tensor2d(iris.map(item => [
        item.species === 'setosa' ? 1 : 0,
        item.species === 'virginica' ? 1 : 0,
        item.species === 'versicolor' ? 1 : 0
    ]));

    model = tf.sequential();
    model.add(tf.layers.dense({ inputShape: [4], units: 8, activation: 'relu' }));
    model.add(tf.layers.dense({ units: 10, activation: 'relu' }));
    model.add(tf.layers.dense({ units: 3, activation: 'softmax' }));

    model.compile({
        optimizer: tf.train.adam(parseFloat(learningRate)),
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy']
    });

    const history = await model.fit(trainingData, outputData, {
        epochs: parseInt(epochs)
    });

    const finalAccuracy = history.history.acc?.at(-1) || history.history.accuracy?.at(-1) || 0;

    res.status(200).json({
        status: `Training complete for ${epochs} epochs`,
        accuracy: finalAccuracy
    });
};

exports.predict = async function (req, res) {
    if (!model) {
        return res.status(400).json({ error: 'Model not trained yet. Please train the model first.' });
    }

    const { sepal_length, sepal_width, petal_length, petal_width } = req.body;

    if (
        sepal_length == null ||
        sepal_width == null ||
        petal_length == null ||
        petal_width == null
    ) {
        return res.status(400).json({ error: 'All feature inputs are required' });
    }

    const input = tf.tensor2d([[ 
        parseFloat(sepal_length),
        parseFloat(sepal_width),
        parseFloat(petal_length),
        parseFloat(petal_width)
    ]]);

    const prediction = model.predict(input);
    const result = await prediction.array();
    const predictedIndex = result[0].indexOf(Math.max(...result[0]));
    const species = ['setosa', 'virginica', 'versicolor'][predictedIndex];

    res.status(200).json({ prediction: species });
};
