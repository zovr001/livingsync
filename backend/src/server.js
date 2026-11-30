import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import membersRouter from './routes/members.js'
import expensesRouter from './routes/expenses.js'
import choresRouter from './routes/chores.js'
import shoppingRouter from './routes/shopping.js'
import balancesRouter from './routes/balances.js'
import choreActionsRouter from './routes/choreActions.js'
import authRouter from './routes/auth.js'
import housesRouter from './routes/houses.js'
import { requireAuth, requireHouse } from './middleware/auth.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

dotenv.config()

if (!process.env.JWT_SECRET) {
  console.error('ยังไม่ได้ตั้งค่า JWT_SECRET ใน backend/.env')
  process.exit(1)
}

const app = express()
const PORT = Number(process.env.PORT || 5000)
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

const inHouse = [requireAuth, requireHouse]

app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'LivingSync API' }))
app.use('/api/auth', authRouter)
app.use('/api/houses', requireAuth, housesRouter)
app.use('/api/members', ...inHouse, membersRouter)
app.use('/api/expenses', ...inHouse, expensesRouter)
app.use('/api/chores', ...inHouse, choresRouter)
app.use('/api/chores', ...inHouse, choreActionsRouter)
app.use('/api/shopping', ...inHouse, shoppingRouter)
app.use('/api', ...inHouse, balancesRouter)
app.use(notFound)
app.use(errorHandler)

app.listen(PORT, () => console.log(`LivingSync API running at http://localhost:${PORT}`))