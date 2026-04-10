import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Card, Container, Text, Title } from './styles'

type LocationState = {
  orderId?: string
}

const Success = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { orderId } = (location.state as LocationState) || {}

  return (
    <Container>
      <Card>
        <Title>Pedido realizado - {orderId || '---'}</Title>
        <Text>
          Estamos felizes em informar que seu pedido já está em processo de preparação e, em breve, será entregue no endereço fornecido.
          <br />
          <br />
          Gostaríamos de ressaltar que nossos entregadores não estão autorizados a realizar cobranças extras.
          <br />
          <br />
          Lembre-se da importância de higienizar as mãos após o recebimento do seu pedido, garantindo assim sua segurança e bem-estar.
          <br />
          <br />
          Esperamos que desfrute de uma ótima experiência gastronômica. Bom apetite.
        </Text>
        <Button type="button" onClick={() => navigate('/')}>
          Concluir
        </Button>
      </Card>
    </Container>
  )
}

export default Success