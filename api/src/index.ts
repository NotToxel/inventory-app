import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import prisma from './prisma';

import router from './routes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
    res.send('OK');
});

app.use('/', router);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
