import express from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

// Não anuncia qual framework a API usa
app.disable('x-powered-by');

// Verificação de saúde: confirma que a API está no ar
app.get('/health', (req,res) => {
    res.status(200).json({ status: 'ok'});
});

app.listen(PORT, (error) =>{
    if (error) throw error; //ex.: porta já em uso
    console.log(`Servidor rodando em http://localhost:${PORT}`);

});