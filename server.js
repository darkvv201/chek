const wa = require('@open-wa/wa-automate');
const express = require('express');
const app = express();

app.use(express.json());

app.post('/check', async (req, res) => {
    const numbers = req.body.numbers || [];
    if (!Array.isArray(numbers)) return res.status(400).send("Invalid input");

    try {
        const client = await wa.create({
            sessionId: "CHECKER_SESSION",
            authTimeout: 60,
            blockCrashLogs: true,
            disableSpins: true,
            headless: true,
            useChrome: true,
            cacheEnabled: false,
            qrTimeout: 0,
        });
        let validNumbers = [];

        for (let num of numbers) {
            try {
                const status = await client.checkNumberStatus(num + '@c.us');
                if (status.canReceiveMessage) validNumbers.push(num);
            } catch (err) {
                console.error("Error checking number:", num);
            }
        }

        await client.kill();
        res.json({ validNumbers });
    } catch (e) {
        console.error(e);
        res.status(500).send("Server error");
    }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));