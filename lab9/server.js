require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');
const app = express();
app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get('/', (req, res) => res.redirect('/api-docs/'));

const MONGO_URL = process.env.MONGO_URL || 'mongodb+srv://ahmedamrelsaharty50_db_user:1Pwy8qqjsuPhzSoE@minitwitter.kp3xkc4.mongodb.net/';

const schemaOptions = {
    versionKey: false,
    toJSON: { transform: (doc, ret) => { delete ret._id; } }
};
const Post = mongoose.model('Post', new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    title: { type: String, required: true },
    content: { type: String, required: true }
}, schemaOptions));
const Comment = mongoose.model('Comment', new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    postId: { type: Number, required: true, index: true },
    content: { type: String, required: true }
}, schemaOptions));
const Counter = mongoose.model('Counter', new mongoose.Schema({
    _id: String,
    value: Number
}, { versionKey: false }));

async function nextId(name) {
    const counter = await Counter.findOneAndUpdate(
        { _id: name },
        { $inc: { value: 1 } },
        { upsert: true, returnDocument: 'after' }
    );
    return counter.value;
}

const asyncHandler = handler => (req, res, next) => handler(req, res, next).catch(next);

function validText(value) {
    return typeof value === 'string' && value.trim().length > 0;
}
async function findPost(req) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return null;
    return Post.findOne({ id });
}

app.get('/posts', asyncHandler(async (req, res) => {
    res.json(await Post.find().sort({ id: 1 }));
}));

app.post('/posts', asyncHandler(async (req, res) => {
    const { title, content } = req.body || {};
    if (!validText(title) || !validText(content)) {
        return res.status(400).json({ error: 'Title and content are required' });
    }
    const post = new Post({ id: await nextId('posts'), title, content });
    console.log(`Adding this new post ${JSON.stringify(post)}`);
    await post.save();
    res.status(201).end();
}));

app.get('/posts/:id', asyncHandler(async (req, res) => {
    const post = await findPost(req);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(post);
}));

app.put('/posts/:id', asyncHandler(async (req, res) => {
    const post = await findPost(req);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const { title, content } = req.body || {};
    if (!validText(title) || !validText(content)) {
        return res.status(400).json({ error: 'Title and content are required' });
    }
    post.title = title;
    post.content = content;
    await post.save();
    res.json(post);
}));

app.delete('/posts/:id', asyncHandler(async (req, res) => {
    const post = await findPost(req);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    await post.deleteOne();
    await Comment.deleteMany({ postId: post.id });
    res.status(204).end();
}));

app.get('/posts/:id/comments', asyncHandler(async (req, res) => {
    const post = await findPost(req);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(await Comment.find({ postId: post.id }).sort({ id: 1 }));
}));

app.post('/posts/:id/comments', asyncHandler(async (req, res) => {
    const post = await findPost(req);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const { content } = req.body || {};
    if (!validText(content)) {
        return res.status(400).json({ error: 'Comment content is required' });
    }
    const comment = await Comment.create({ id: await nextId('comments'), postId: post.id, content });
    res.status(201).json(comment);
}));

app.use((req, res) => res.status(404).json({ error: 'Endpoint not found' }));
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON' });
    }
    console.error(err);
    res.status(err.status || 500).json({ error: 'Request failed' });
});

if (require.main === module) {
    const port = process.env.PORT || 3000;
    mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 })
        .then(() => {
            console.log('Connected to MongoDB');
            app.listen(port, () => {
                console.log(`Server running on http://localhost:${port}`);
                console.log(`Swagger UI: http://localhost:${port}/api-docs/`);
            });
        })
        .catch(err => {
            console.error('Could not connect to MongoDB:', err.message);
            process.exit(1);
        });
}
module.exports = app;
