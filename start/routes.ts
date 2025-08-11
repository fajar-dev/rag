/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

const ChatsController = () => import('#controllers/chats_controller')
import router from '@adonisjs/core/services/router'

router.post('/ask', [ChatsController, 'ask'])
