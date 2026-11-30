import { Router } from 'express'
import { listHouses, createHouse, joinHouse } from '../controllers/houseController.js'

const router = Router()
router.get('/', listHouses)
router.post('/', createHouse)
router.post('/join', joinHouse)

export default router