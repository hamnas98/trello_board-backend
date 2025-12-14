require('dotenv').config();
const mongoose = require('mongoose');
const Board = require('../models/Board');
const List = require('../models/List');
const Card = require('../models/Card');

const seedDatabase = async () => {
  try {
    console.log('Mongo URI:', process.env.MONGO_URI);
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Card.deleteMany({});
    await List.deleteMany({});
    await Board.deleteMany({});
    console.log('Cleared existing data');

    // Create board
    const board = await Board.create({
      title: 'Project Board'
    });
    console.log('Created board:', board._id);

    // Create lists
    const todoList = await List.create({
      boardId: board._id,
      title: 'Todo',
      position: 0
    });

    const inProgressList = await List.create({
      boardId: board._id,
      title: 'In Progress',
      position: 1
    });

    const doneList = await List.create({
      boardId: board._id,
      title: 'Done',
      position: 2
    });

    console.log('Created 3 lists');

    // Create cards for Todo list
    await Card.create({
      listId: todoList._id,
      title: 'Design landing page',
      description: 'Create mockups in Figma',
      position: 0
    });

    await Card.create({
      listId: todoList._id,
      title: 'Setup Gitup',
      description: 'Configure GitHub Actions',
      position: 1
    });

    // Create card for In Progress list
    await Card.create({
      listId: inProgressList._id,
      title: 'Implement drag & drop',
      description: 'Using native js or any libraries',
      position: 0
    });

    // Create cards for Done list
    await Card.create({
      listId: doneList._id,
      title: 'Project planning',
      description: 'Initial requirements gathering',
      position: 0
    });

    await Card.create({
      listId: doneList._id,
      title: 'Database schema design',
      description: 'Design MongoDB collections',
      position: 1
    });

    console.log('Created 5 cards');
    console.log(' Database seeded successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error(' Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();