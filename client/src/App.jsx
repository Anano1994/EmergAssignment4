import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [epochs, setEpochs] = useState(100);
  const [learningRate, setLearningRate] = useState(0.06);

  const [sepalLength, setSepalLength] = useState('');
  const [sepalWidth, setSepalWidth] = useState('');
  const [petalLength, setPetalLength] = useState('');
  const [petalWidth, setPetalWidth] = useState('');

  const [prediction, setPrediction] = useState(null);
  const [trainStatus, setTrainStatus] = useState('');
  const [error, setError] = useState('');

  const handleTrain = async () => {
    try {
      setTrainStatus('Training...');
      setPrediction(null);
      setError('');
      const response = await axios.post('http://localhost:5000/train', {
        epochs,
        learningRate,
      });
      setTrainStatus(`${response.data.status}. Accuracy: ${(response.data.accuracy * 100).toFixed(2)}%`);
    } catch (err) {
      console.error('Training error:', err);
      setTrainStatus('');
      setError('Training failed. Check console or backend.');
    }
  };

  const handlePredict = async () => {
    try {
      setError('');
      const response = await axios.post('http://localhost:5000/predict', {
        sepal_length: parseFloat(sepalLength),
        sepal_width: parseFloat(sepalWidth),
        petal_length: parseFloat(petalLength),
        petal_width: parseFloat(petalWidth),
      });
      setPrediction(response.data.prediction);
    } catch (err) {
      console.error('Prediction error:', err);
      setPrediction(null);
      setError('Prediction failed. Please check your inputs or train the model first.');
    }
  };

  return (
    <div className="App" style={{ textAlign: 'center', padding: '2rem' }}>
      <h1>Iris Flower Classifier</h1>

      <div className="train-section">
        <h2>Train the Model</h2>
        <label>
          Epochs:
          <input type="number" value={epochs} onChange={(e) => setEpochs(parseInt(e.target.value))} min="1" />
        </label>
        <label>
          Learning Rate:
          <input type="number" value={learningRate} onChange={(e) => setLearningRate(parseFloat(e.target.value))} step="0.01" />
        </label>
        <button onClick={handleTrain}>Train</button>
        {trainStatus && <p>{trainStatus}</p>}
      </div>

      <div className="predict-section">
        <h2>Predict Iris Species</h2>
        <label>
          Sepal Length:
          <input type="number" value={sepalLength} onChange={(e) => setSepalLength(e.target.value)} step="0.1" />
        </label>
        <label>
          Sepal Width:
          <input type="number" value={sepalWidth} onChange={(e) => setSepalWidth(e.target.value)} step="0.1" />
        </label>
        <label>
          Petal Length:
          <input type="number" value={petalLength} onChange={(e) => setPetalLength(e.target.value)} step="0.1" />
        </label>
        <label>
          Petal Width:
          <input type="number" value={petalWidth} onChange={(e) => setPetalWidth(e.target.value)} step="0.1" />
        </label>
        <button onClick={handlePredict}>Predict</button>
        {prediction && <h3>Predicted Species: {prediction}</h3>}
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}

export default App;
