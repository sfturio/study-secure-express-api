import express from "express"; // importa o framework pra deentro do arquivo
import dotenv from "dotenv";
dotenv.config();

const app = express(); // app que representa o servidor 
const port = process.env.PORT; // Porta onde o servidor vai rodar. Definida via variável de ambiente para permitir diferentes ambientes (dev, prod, deploy).
const masterkey = process.env.MASTER_KEY; // Chave secreta usada para autenticação Bearer. Mantida no .env por segurança e não exposta no código.

app.use(express.json()); // registra um middleware global, convert JSON to JS object, sem isso req.body === undefined

app.get("/hello", (req, res) => {
    res.send("Hello world");
});

app.listen(port, ()=> { // faz o servidor escutar requisiçoes
    console.log(`Successfully started server on port ${port}`);
});

app.get ("/hello", (req, res) => {  // chama rota, significa quando o servidor receber um get em hello, execute a função
    return res.json({"message": "Hello world"})
})

app.get("/random", (req, res) => {
    if (jokes.length === 0) { // VALIDA, VERIFICA SE O ARRAY NAO ESTA VAZIO
        return res.status(404).json({
            error: "No jokes available"
        });
    }
    const randomIndex = Math.floor(Math.random() * jokes.length); // PROCESSA
    return res.json(jokes[randomIndex]); // RETORNA RESPOSTA
});

app.get("/jokes/:id", (req, res) => {
    const id = Number(req.params.id); // req.params sempre retorna string, converte pra num
    const joke = jokes.find(j => j.id === id); // usamos find, filter retorna um array e queremos um objeto
    if (!joke) {  // valida se o joke(id) existe
        return res.status(404).json({
            error: "Joke not found"
        });
    }
    return res.json(joke);
});

// GET

app.get("/jokes", (req, res) => {
const type = req.query.type; // extrai o type
if (!type) { // valida
    return res.json(jokes);
}
const filteredJokes = jokes.filter(j => j.jokeType === type); //filtra os jokes pelo query
return res.json(filteredJokes);
});

// POST

app.post("/jokes", (req, res) => {
    const { jokeText, jokeType } = req.body; // Desestruturação const { example, example2 } = req.body;
    if (!jokeText || !jokeType) {
        return res.status(400).json({error:"Bad request"})
    }
    let newId;
    if (jokes.length === 0) {
        newId = 1;
    } else {
        const maxId = Math.max(...jokes.map(j => j.id));
        newId = maxId + 1;
    }
    const newJoke = { // cria o objeto
  id: newId,
  jokeText: jokeText,
  jokeType: jokeType
};
jokes.push(newJoke);
return res.status(201).json(newJoke);
});

// PUT

app.put("/jokes/:id", (req, res) => { 
const id = Number(req.params.id); // extrair id
const index = jokes.findIndex(j => j.id === id);
if (index === -1) {
    return res.status(404).json({
        error: "Joke not found"
    });
}
const { jokeText, jokeType } = req.body;
if (!jokeText || !jokeType) { // valida
    return res.status(400).json({
        error: "Bad request"
    });
    
}
jokes[index] = { // substitui o objeto
    id: id,
    jokeText: jokeText,
    jokeType: jokeType
};
return res.json(jokes[index]);
});

// PATCH

app.patch("/jokes/:id", (req, res) => {
  const id = parseInt(req.params.id);

  // encontrar a piada
  const joke = jokes.find(j => j.id === id);

  // se não existir
  if (!joke) {
    return res.status(404).json({ error: "Joke not found" });
  }

  // atualizar apenas o que vier no body
  if (req.body.jokeText) {
    joke.jokeText = req.body.jokeText;
  }

  if (req.body.jokeType) {
    joke.jokeType = req.body.jokeType;
  }

  res.json(joke);
});

//  DELETE 
app.delete("/jokes/:id", (req, res) => {
  const id = parseInt(req.params.id);

  const index = jokes.findIndex(j => j.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Joke not found" });
  }

  const deleted = jokes.splice(index, 1)[0];
  res.json({ message: "Deleted", deleted });
});


// DELETE All (protected with Bearer Token)
app.delete("/all", (req, res) => {
  const authHeader = req.headers.authorization;

  // verifica se existe header
  if (!authHeader) {
    return res.status(401).json({ error: "Authorization header missing" });
  }

  // formato esperado: Bearer TOKEN
  const token = authHeader.split(" ")[1];

  // verifica se token é válido
  if (token !== masterKey) {
    return res.status(403).json({ error: "Invalid token" });
  }

  jokes = [];

  res.json({ message: "All jokes deleted" });
});