// const database = {
//   findOrder: async function(id) {
//     // ...
//   }
// };
//This is just ES6 Shorthand to write
// Its a proper key value pair

//This is acting as an in memory database for the actual sql thing
const database = {
    async findOrder(id) {
        const orders = [
            { id: 1, amount: 1000 },
            { id: 2, amount: 500 }
        ];

        return orders.find(order => order.id === id) ?? null;
    }
};

export default database;