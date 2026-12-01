const { test } = require('node:test');
const assert = require('node:assert/strict');
const app = require('./server');

test('Mini Twitter API workflow', async (t) => {
    const server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    t.after(() => new Promise(resolve => server.close(resolve)));
    const base = `http://127.0.0.1:${server.address().port}`;
    async function request(method, path, body) {
        const res = await fetch(base + path, {
            method,
            ...(body === undefined ? {} : {
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            })
        });
        const text = await res.text();
        return { status: res.status, data: text ? JSON.parse(text) : null };
    }
    const first = { title: 'First post', content: 'Hello' };
    await t.test('GET posts: initially empty', async () => {
        assert.deepEqual(await request('GET', '/posts'), { status: 200, data: [] });
    });
    await t.test('POST posts: create post', async () => {
        assert.equal((await request('POST', '/posts', first)).status, 201);
        assert.deepEqual((await request('GET', '/posts')).data, [{ id: 1, ...first }]);
    });
    await t.test('GET post by ID', async () => {
        assert.deepEqual(await request('GET', '/posts/1'), { status: 200, data: { id: 1, ...first } });
    });
    await t.test('PUT post: update', async () => {
        const updated = { title: 'Updated', content: 'Edited' };
        assert.deepEqual(await request('PUT', '/posts/1', updated), { status: 200, data: { id: 1, ...updated } });
        assert.deepEqual((await request('GET', '/posts/1')).data, { id: 1, ...updated });
    });
    await t.test('GET comments: initially empty', async () => {
        assert.deepEqual(await request('GET', '/posts/1/comments'), { status: 200, data: [] });
    });
    await t.test('POST comment and GET comments', async () => {
        const comment = { id: 1, postId: 1, content: 'Nice!' };
        assert.deepEqual(await request('POST', '/posts/1/comments', { content: 'Nice!' }), { status: 201, data: comment });
        assert.deepEqual((await request('GET', '/posts/1/comments')).data, [comment]);
    });
    await t.test('Invalid input and missing post', async () => {
        assert.equal((await request('POST', '/posts', {})).status, 400);
        assert.equal((await request('PUT', '/posts/1', {})).status, 400);
        assert.equal((await request('POST', '/posts/1/comments', {})).status, 400);
        for (const [method, path] of [['GET','/posts/99'],['PUT','/posts/99'],['DELETE','/posts/99'],['GET','/posts/99/comments'],['POST','/posts/99/comments']]) {
            assert.equal((await request(method,path, ['POST','PUT'].includes(method) ? first : undefined)).status,404);
        }
    });
    await t.test('DELETE post and verify deletion', async () => {
        assert.equal((await request('DELETE', '/posts/1')).status, 204);
        assert.equal((await request('GET', '/posts/1')).status, 404);
        assert.deepEqual((await request('GET', '/posts')).data, []);
        assert.equal((await request('POST', '/posts', first)).status, 201);
        assert.equal((await request('GET', '/posts/2')).data.id, 2);
        assert.deepEqual((await request('GET', '/posts/2/comments')).data, []);
    });
    await t.test('Swagger UI loads', async () => {
        const response = await fetch(base + '/api-docs/');
        assert.equal(response.status, 200);
        assert.match(await response.text(), /Swagger UI/i);
    });
});
