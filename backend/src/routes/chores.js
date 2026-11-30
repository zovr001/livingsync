import { Router } from 'express'
import {
  list,
  create,
  remove,
  update,
} from '../controllers/crudController.js'

const router = Router()

router.get('/', list('chores'))
router.post('/', create('chores'))
router.patch('/:id', update('chores'))
router.delete('/:id', remove('chores'))

export default router