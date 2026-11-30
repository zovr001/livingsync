import { Router } from 'express'
import { list, create, update, remove } from '../controllers/crudController.js'
import { setSplits } from '../controllers/balanceController.js'

const router = Router()
router.get('/', list('expenses'))
router.post('/', create('expenses'))
router.put('/:id', update('expenses'))
router.put('/:id/splits', setSplits)
router.delete('/:id', remove('expenses'))
export default router