const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const  cors = require('cors')
const app = express()
const port = 3030;

app.use(cors())
app.use(express.json({ limit: '32kb' }));

const readSeed = name => JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', name + '.json'), 'utf8')
)[name];


const Reviews = require('./review');

const Dealerships = require('./dealership');

async function seed(Model, records) {
  await Model.bulkWrite(records.map(record => ({
    updateOne: { filter: { id: record.id }, update: { $setOnInsert: record }, upsert: true },
  })));
}

function readDealers(filter) {
  return async (req, res) => {
    try {
      res.json(await Dealerships.find(filter(req.params)).collation({ locale: 'en', strength: 2 }).sort({ id: 1 }).lean());
    } catch (error) {
      console.error(error);
      res.status(503).json({ error: 'Could not retrieve dealerships' });
    }
  };
}


// Express route to home
app.get('/', async (req, res) => {
    res.send("Welcome to the Mongoose API")
});

// Express route to fetch all reviews
app.get('/fetchReviews', async (req, res) => {
  try {
    const documents = await Reviews.find();
    res.json(documents);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching documents' });
  }
});

// Express route to fetch reviews by a particular dealer
app.get('/fetchReviews/dealer/:id', async (req, res) => {
  try {
    const documents = await Reviews.find({dealership: req.params.id});
    res.json(documents);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching documents' });
  }
});

// Express route to fetch all dealerships
app.get('/fetchDealers', readDealers(() => ({})));

// Express route to fetch Dealers by a particular state
app.get('/fetchDealers/:state', readDealers(({ state }) => (
  state.length === 2 ? { st: state } : { state }
)));

// Express route to fetch dealer by a particular id
app.get('/fetchDealer/:id', readDealers(({ id }) => ({ id: Number(id) || null })));

//Express route to insert review
const counters = mongoose.model('Counter', new mongoose.Schema({ _id: String, value: Number }));
app.post('/insert_review', async (req, res) => {
  try {
    const { name, dealership, review, purchase, purchase_date, car_make, car_model, car_year } = req.body;
    const counter = await counters.findByIdAndUpdate('reviews', { $inc: { value: 1 } }, { new: true });
    const savedReview = await Reviews.create({
      id: counter.value, name, dealership, review, purchase, purchase_date, car_make, car_model, car_year,
    });
    res.status(201).json(savedReview);
  } catch (error) {
    console.error(error);
    res.status(error instanceof mongoose.Error.ValidationError ? 400 : 503)
      .json({ error: 'Could not save the review' });
  }
});

// Start the Express server
async function start() {
  await mongoose.connect(process.env.MONGO_URL || 'mongodb://mongo_db:27017/dealershipsDB');
  await seed(Dealerships, readSeed('dealerships'));
  await seed(Reviews, readSeed('reviews'));
  const latest = await Reviews.findOne().sort({ id: -1 }).lean();
  await counters.updateOne({ _id: 'reviews' }, { $max: { value: latest?.id || 0 } }, { upsert: true });
  app.listen(port, () => console.log(`Server is running on http://localhost:${port}`));
}

start().catch(error => {
  console.error('Database startup failed:', error);
  process.exitCode = 1;
});
