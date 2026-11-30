import { Router } from 'express'
import {
  list,
  create,
  remove,
  update,
} from '../controllers/crudController.js'

const router = Router()

router.get('/', list('shopping'))
router.post('/', create('shopping'))
router.patch('/:id', update('shopping'))
router.delete('/:id', remove('shopping'))

export default router