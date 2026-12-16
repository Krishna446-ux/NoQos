import createApp from '../src/app.js'
import database from './database.js'
const port = 3000
const app = createApp(database);
app.listen(port, () => {
    console.log("Server is running at port:", port)
})