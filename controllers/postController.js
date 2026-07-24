const Post = require('../models/Post');
const RESPONSE_CODES = require('../constants/RESPONSE_CODES');
const RESPONSE_STATUS = require('../constants/RESPONSE_STATUS');

// 1. CRÉER une publication (admin ET superadmin)
exports.createPost = async (req, res) => {
  try {
    const { title, description } = req.body;
    const postImage = req.file ? req.file.path : null;
    const userId = req.auth.userId;

    const newPost = await Post.create({
      title,
      description,
      postImage,
      userId
    });

    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS,
      message: "Publication créée avec succès !",
      post: newPost
    });
  } catch (error) {
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS,
      message: "Erreur lors de la création.",
      error: error.message
    });
  }
};

// 2. LIRE : superadmin voit tout, admin voit seulement les siennes
exports.getMyPosts = async (req, res) => {
  try {
    const { userId, role } = req.auth;

    const whereClause = role === 'superadmin' ? {} : { userId };

    const posts = await Post.findAll({ where: whereClause });
    res.status(RESPONSE_CODES.OK).json(posts);
  } catch (error) {
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS,
      message: "Erreur lors de la récupération.",
      error: error.message
    });
  }
};

// 3. MODIFIER : admin -> seulement les siennes / superadmin -> toutes
exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    const { userId, role } = req.auth;

    // superadmin : pas de filtre sur userId, admin : filtre sur userId
    const whereClause = role === 'superadmin' ? { id } : { id, userId };

    const post = await Post.findOne({ where: whereClause });

    if (!post) {
      return res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS,
        message: "Publication introuvable ou vous n'avez pas le droit de la modifier."
      });
    }

    post.title = title || post.title;
    post.description = description || post.description;
    if (req.file) {
      post.postImage = req.file.path;
    }

    await post.save();
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS,
      message: "Publication modifiée !",
      post
    });
  } catch (error) {
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS,
      message: "Erreur lors de la modification.",
      error: error.message
    });
  }
};

// 4. SUPPRIMER : admin -> seulement les siennes / superadmin -> toutes
exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, role } = req.auth;

    const whereClause = role === 'superadmin' ? { id } : { id, userId };

    const post = await Post.findOne({ where: whereClause });

    if (!post) {
      return res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS,
        message: "Publication introuvable ou vous n'avez pas le droit de la supprimer."
      });
    }

    await post.destroy();
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS,
      message: "Publication supprimée avec succès !"
    });
  } catch (error) {
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS,
      message: "Erreur lors de la suppression.",
      error: error.message
    });
  }
};