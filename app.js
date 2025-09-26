const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');
const db = require('./database/db');
require('dotenv').config();

const app = express();
const port = 3000;


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

app.get('/', async (req, res) => {
    try {
        const [menu] = await db.promise().query('SELECT * FROM menu');
        res.render('index', { menu });
    } catch (err) {
        console.error(err);
        res.status(500).send('Internal Server Error');
    }   
});

app.get('/form', (req, res) => {
    res.render('form', { item: { id: null, nama: '', deskripsi: '', harga: '' } }  );
});

app.get('/form/:id', async (req, res) => {
    try {
        const [items] = await db.promise().query('SELECT * FROM menu WHERE id = ?', [req.params.id]);
        if (items.length === 0) {
            return res.status(404).send('Item not found');
        }
        res.render('form', { item: items[0] });
    } catch (err) {
        console.error(err);
        res.status(500).send('Internal Server Error');
    }
});

app.post('/form', async (req, res) => {
    const { nama, deskripsi, harga } = req.body;
    if (!nama || !deskripsi || !harga) {
        return res.status(400).send('All fields are required');
    }
    try {
        await db.promise().query('INSERT INTO menu (nama, deskripsi, harga) VALUES (?, ?, ?)', [nama, deskripsi, harga]);
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send('Internal Server Error');
    }   
});

app.post('/form/:id', async (req, res) => {
    const { nama, deskripsi, harga } = req.body;
    if (!nama || !deskripsi || !harga) {
        return res.status(400).send('All fields are required');
    }   
    try {
        const [result] = await db.promise().query('UPDATE menu SET nama = ?, deskripsi = ?, harga = ? WHERE id = ?', [nama, deskripsi, harga, req.params.id]);  
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send('Internal Server Error');
    }   
});
app.post('/delete/:id', async (req, res) => {
    try {
        await db.promise().query('DELETE FROM menu WHERE id = ?', [req.params.id]); 
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send('Internal Server Error');
    }
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});