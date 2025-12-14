const Board = require('../models/Board');
const List = require('../models/List');
const Card = require('../models/Card');


const getBoard = async (req, res) => {
  try {

    const board = await Board.findOne();
    
    if (!board) {
      return res.status(404).json({
        success: false,
        error: 'Board not found'
      });
    }

    const lists = await List.find({ boardId: board._id }).sort({ position: 1 });


    const listsWithCards = await Promise.all(
      lists.map(async (list) => {
        const cards = await Card.find({ listId: list._id }).sort({ position: 1 });
        
        return {
          id: list._id,
          title: list.title,
          position: list.position,
          cards: cards.map(card => ({
            id: card._id,
            title: card.title,
            description: card.description,
            listId: card.listId,
            position: card.position
          }))
        };
      })
    );

    res.status(200).json({
      success: true,
      data: {
        board: {
          id: board._id,
          title: board.title
        },
        lists: listsWithCards
      }
    });

  } catch (error) {
    console.error('Error fetching board:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch board data'
    });
  }
};


const moveCard = async (req, res) => {
  try {
    const { cardId, sourceListId, destinationListId, newPosition } = req.body;

    if (!cardId || !sourceListId || !destinationListId || newPosition === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: cardId, sourceListId, destinationListId, newPosition'
      });
    }

    if (typeof newPosition !== 'number' || newPosition < 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid position: must be a non-negative number'
      });
    }

    const card = await Card.findById(cardId);
    if (!card) {
      return res.status(404).json({
        success: false,
        error: `Card with id '${cardId}' not found`
      });
    }


    const sourceList = await List.findById(sourceListId);
    if (!sourceList) {
      return res.status(404).json({
        success: false,
        error: `Source list with id '${sourceListId}' not found`
      });
    }

    const destinationList = await List.findById(destinationListId);
    if (!destinationList) {
      return res.status(404).json({
        success: false,
        error: `Destination list with id '${destinationListId}' not found`
      });
    }

    if (card.listId.toString() !== sourceListId) {
      return res.status(400).json({
        success: false,
        error: `Card '${cardId}' does not belong to list '${sourceListId}'`
      });
    }

    const destCardCount = await Card.countDocuments({ listId: destinationListId });
    const maxPosition = sourceListId === destinationListId 
      ? destCardCount - 1 
      : destCardCount;

    if (newPosition > maxPosition) {
      return res.status(400).json({
        success: false,
        error: `Invalid position: must be between 0 and ${maxPosition}`
      });
    }


    if (sourceListId === destinationListId) {
      const oldPosition = card.position;

      if (oldPosition !== newPosition) {

        if (newPosition > oldPosition) {
          await Card.updateMany(
            { 
              listId: sourceListId,
              position: { $gt: oldPosition, $lte: newPosition }
            },
            { $inc: { position: -1 } }
          );
        } 

        else {
          await Card.updateMany(
            { 
              listId: sourceListId,
              position: { $gte: newPosition, $lt: oldPosition }
            },
            { $inc: { position: 1 } }
          );
        }


        card.position = newPosition;
        await card.save();
      }
    } 

    else {

      await Card.updateMany(
        { 
          listId: sourceListId,
          position: { $gt: card.position }
        },
        { $inc: { position: -1 } }
      );


      await Card.updateMany(
        { 
          listId: destinationListId,
          position: { $gte: newPosition }
        },
        { $inc: { position: 1 } }
      );

  
      card.listId = destinationListId;
      card.position = newPosition;
      await card.save();
    }


    const updatedCard = await Card.findById(cardId);

    res.status(200).json({
      success: true,
      data: {
        card: {
          id: updatedCard._id,
          title: updatedCard.title,
          description: updatedCard.description,
          listId: updatedCard.listId,
          position: updatedCard.position
        },
        affectedLists: sourceListId === destinationListId 
          ? [sourceListId] 
          : [sourceListId, destinationListId]
      }
    });

  } catch (error) {
    console.error('Error moving card:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to move card'
    });
  }
};


const createCard = async (req, res) => {
  try {
    const { title, description, listId } = req.body;


    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Title is required'
      });
    }

    if (!listId) {
      return res.status(400).json({
        success: false,
        error: 'List ID is required'
      });
    }


    const list = await List.findById(listId);
    if (!list) {
      return res.status(404).json({
        success: false,
        error: `List with id '${listId}' not found`
      });
    }

  
    const cardCount = await Card.countDocuments({ listId });


    const newCard = await Card.create({
      listId,
      title: title.trim(),
      description: description ? description.trim() : '',
      position: cardCount
    });

    res.status(201).json({
      success: true,
      data: {
        card: {
          id: newCard._id,
          title: newCard.title,
          description: newCard.description,
          listId: newCard.listId,
          position: newCard.position
        }
      }
    });

  } catch (error) {
    console.error('Error creating card:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create card'
    });
  }
};

module.exports = {
  getBoard,
  moveCard,
  createCard
};