const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');
const app = express();
app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get('/', (req, res) => res.redirect('/api-docs/'));

// Lab 8: store data in JavaScript arrays and objects.
const posts = [];
const comments = [];
let nextPostId = 1;
let nextCommentId = 1;

function validText(value) {
    return typeof value === 'string' && value.trim().length > 0;
}
function findPost(req) {
    return posts.find(post => post.id === Number(req.params.id));
}

app.get('/posts', (req, res) => {
    res.json(posts);
});

// Based on the POST example on page 29 of Lab 8.
app.post('/posts', (req, res) => {
    const { title, content } = req.body || {};
    if (!validText(title) || !validText(content)) {
        return res.status(400).json({ error: 'Title and content are required' });
    }
    const post = { id: nextPostId++, title, content };
    console.log(`Adding this new post ${JSON.stringify(post)}`);
    posts.push(post);
    console.log(`Posts: ${JSON.stringify(posts)}`);
    res.status(201).end();
});

app.get('/posts/:id', (req, res) => {
    const post = findPost(req);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(post);
});

app.put('/posts/:id', (req, res) => {
    const post = findPost(req);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const { title, content } = req.body || {};
    if (!validText(title) || !validText(content)) {
        return res.status(400).json({ error: 'Title and content are required' });
    }
    post.title = title;
    post.content = content;
    res.json(post);
});

app.delete('/posts/:id', (req, res) => {
    const post = findPost(req);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    posts.splice(posts.indexOf(post), 1);
    // Remove comments belonging to the deleted post.
    for (let i = comments.length - 1; i >= 0; i--) {
        if (comments[i].postId === post.id) comments.splice(i, 1);
    }
    res.status(204).end();
});

app.get('/posts/:id/comments', (req, res) => {
    const post = findPost(req);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(comments.filter(comment => comment.postId === post.id));
});

app.post('/posts/:id/comments', (req, res) => {
    const post = findPost(req);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const { content } = req.body || {};
    if (!validText(content)) {
        return res.status(400).json({ error: 'Comment content is required' });
    }
    const comment = { id: nextCommentId++, postId: post.id, content };
    comments.push(comment);
    res.status(201).json(comment);
});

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
    app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
        console.log(`Swagger UI: http://localhost:${port}/api-docs/`);
    });
}
module.exports = app;
