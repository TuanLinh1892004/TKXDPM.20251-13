import * as dotenv from 'dotenv'
dotenv.config();

export default () => ({
    port: Number(process.env.PORT) || 3000,
    randomWords: "Hello World"
});