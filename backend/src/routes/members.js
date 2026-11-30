import { Router } from 'express'
import { list, create, remove } from '../controllers/crudController.js'
const router = Router()
router.get('/', list('members'))
router.post('/', create('members'))
router.delete('/:id', remove('members'))
export default router
