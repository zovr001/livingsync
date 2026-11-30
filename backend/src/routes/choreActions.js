import { Router } from 'express'
import { completeChore } from '../controllers/choreController.js'

const router = Router()
router.post('/:id/complete', completeChore)

export default router