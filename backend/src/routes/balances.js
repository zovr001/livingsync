import { Router } from 'express'
import { getBalances, createSettlement } from '../controllers/balanceController.js'
import { update } from '../controllers/crudController.js'

const router = Router()
router.get('/balances', getBalances)
router.post('/settlements', createSettlement)
router.put('/chores/:id', update('chores'))
router.put('/shopping/:id', update('shopping'))

export default router