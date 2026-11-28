import express from "express"

const app = express.Router()

app.use(express.json());

app.get('/testar', (req, res)=> {
    res.sendFile(__dirname "")
})