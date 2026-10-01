import 'dotenv/config'
import { createApp } from './app'
import { createContainer } from './container'

const port = Number(process.env.PORT ?? 3333)
const app = createApp(createContainer())

app.listen(port, () => {
  console.log(`API ouvindo na porta ${port}`)
})
