// @ts-nocheck
// @ts-ignore
import express from "express";
import cors from "cors"
import mysql from "mysql"
import dotenv from "dotenv"
dotenv.config();

const app = express()
const port = process.env.port || 3001



const db = mysql.createConnection({ //CODE COMMENT: create connection to MySQL database
    host: process.env.dbhost,
    user: process.env.dbuser,
    port:process.env.dbport,
    password: process.env.dbpassword,
    database: process.env.dbdatabase,
})

db.connect((err) => {
    if (err) {
    console.error("❌ Échec de la connexion à la base de données :", err.message);
    } else {
    console.log("✅ Connecté à la base de données MySQL  🎉!");
    }
});


app.use(express.json()); //CODE COMMENT: parse incoming requests with JSON payloads
app.use(cors()) // parse with cors

// app.get("/", (req, res) => { //CODE COMMENT: handle GET request for root route
//     res.send("Hello World");
// }); 

// CHERCHER UN LIVRE PAR SON TITRE :

app.get("/books/search", (req, res) => {
    const { title } = req.query;
    // verification avant toute operation si titre existe 
    if (!title) { return res.status(400).json({ message: "le paramètre titre est requis !" }) }
    const q = "SELECT * FROM books WHERE title LIKE ?";
    const searchByTitle = `%${title}%`;
    db.query(q, [searchByTitle], (err, data) => {
        if (err) return res.status(500).json({ message: err.message });
        return res.status(200).json(data)
    })

})




// GET :  recpérer tous les livres
app.get("/books", (req, res) => {
    const q = "SELECT * FROM books"
    db.query(q, (err, data) => {
        if (err) {
            console.error(" database error :", err);
            return res.status(500).json({ err: " ❌ erreur lors de la recuperations des données " })
        }
        return res.status(200).json(data);
    })
});

// GET :  RECUPERER UN SEUL LIVRE EN UTILISANT ID

app.get("/books/:id", (req, res) => {

    const bookId = req.params.id;
    const q = "SELECT * FROM books where id = ?";
    db.query(q, [bookId], (err, data) => {
        if (err) {
            console.err("❌ erreur de sql", err.message);
            res.status(500).json(" erreur dans la recupération des livres !")
        }
        if (data.length === 0) {
            // SI AUCUN LIVRE TROUVÉ 
            return res.status(404).json(" ❌ livre introuvable ! ")
        }
        // EN ENVOIE LE LIVRE TROUVÉ
        res.status(200).json(data[0]); 
    })
})

// POST : ajouter un livre 

app.post("/books", (req, res) => {
    const { title, description, cover } = req.body;
    const q = "INSERT INTO books ( title, description , cover) VALUES (?, ?, ?) ";
    db.query(q, [title, description, cover], (err, data) => {
        if (err) {
            console.err("erreur sql", err.message)
            return res.status(500).json({ message : err.message })
        }
        // console.log("id du livre ajouté :", data.insertId);
        const id = data.insertId
        return res.status(201).json({ message:"livre ajouté avec succés 😁", id})
    })
})

// DELETE : supprimer un livre par ID
app.delete("/books/:id", (req, res) => {
    const bookId = req.params.id;
    const q = "SELECT * FROM books WHERE id = ?";
    db.query(q, [bookId], (err, data) => {
        if (err) {
            console.err("erreur de sql", err.message);
            return res.status(500).json({ message :  err.message})
        }
        if (data.affectedRows === 0) {
        return res.status(404).json({ message: "Livre introuvable ou déjà supprimé." });
        }
        // Log de la suppression réussie : DEBUG 
        // console.log(`[${new Date().toISOString()}] Livre supprimé : id=${bookId}`)
        return res.status(200).json({message :"livre supprimé avec succés 😁"})
    })
})


// PUT : MODIFIER UN LIVRE 
app.put("/books/:id", (req, res) => {
    const bookId = req.params.id;
    const { title, description, cover } = req.body;
    const q = "UPDATE books SET title = ?, description = ?, cover = ? WHERE id = ?";
    db.query(q, [title, description, cover, bookId], (err, data) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.status(200).json({
            message: "le livre a été modifié avec succés 😁",
        })
    })
})


app.listen(port, () => {
    console.log('Server is running  👀');
});



