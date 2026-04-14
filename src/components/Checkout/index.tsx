import { useState, FormEvent, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../../store'
import { removeItem, clearCart } from '../../store/reducers/cart'
import lixeira from '../../assets/images/lixeira.svg'

import {
  Overlay,
  Sidebar,
  Items,
  Item,
  ItemImage,
  ItemInfo,
  ItemTitle,
  ItemPrice,
  RemoveButton,
  Title,
  TotalContainer,
  PrimaryAction,
  DeliveryForm,
  Field,
  TwoColumns,
  Actions,
  SecondaryAction,
  PaymentRowCvv,
  SuccessText
} from './styles'

type Props = {
  isOpen: boolean
  onClose: () => void
}

type CheckoutResponse = {
  orderId: string
}

const Checkout = ({ isOpen, onClose }: Props) => {
  const dispatch = useDispatch()
  const { items } = useSelector((state: RootState) => state.cart)

  const [step, setStep] = useState<'cart' | 'delivery' | 'payment' | 'success'>('cart')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [requestError, setRequestError] = useState('')
  const [orderId, setOrderId] = useState('')

  const [receiver, setReceiver] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [cep, setCep] = useState('')
  const [number, setNumber] = useState('')
  const [complement, setComplement] = useState('')

  const [cardName, setCardName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cvv, setCvv] = useState('')
  const [expiresMonth, setExpiresMonth] = useState('')
  const [expiresYear, setExpiresYear] = useState('')

  useEffect(() => {
    if (!isOpen) {
      setStep('cart')
      setRequestError('')
      setOrderId('')
    }
  }, [isOpen])

  if (!isOpen) return null

  const totalValue = items.reduce((acc, item) => acc + item.preco * item.quantidade, 0)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price)
  }

  const onlyNumbers = (value: string) => value.replace(/\D/g, '')
  const onlyLetters = (value: string) => value.replace(/[^A-Za-zÀ-ÿ\s]/g, '')

  const handleFinish = async (e: FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setRequestError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('https://api-ebac.vercel.app/api/efood/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          products: items.map((item) => ({
            id: item.id,
            price: item.preco
          })),
          delivery: {
            receiver,
            address: {
              description: address,
              city,
              zipCode: cep,
              number: Number(number),
              complement
            }
          },
          payment: {
            card: {
              name: cardName,
              number: cardNumber,
              code: Number(cvv),
              expires: {
                month: Number(expiresMonth),
                year: Number(expiresYear)
              }
            }
          }
        })
      })

      if (!response.ok) {
        throw new Error('Falha ao finalizar pedido')
      }

      const data = (await response.json()) as CheckoutResponse
      setOrderId(data.orderId)
      setStep('success')
    } catch {
      setRequestError('Não foi possível finalizar o pedido. Tente novamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setStep('cart')
    onClose()
  }

  const handleConclude = () => {
    dispatch(clearCart())
    handleClose()
  }

  return (
    <Overlay onClick={handleClose}>
      <Sidebar onClick={(e) => e.stopPropagation()}>
        {step === 'cart' && (
          <>
            <Title>Carrinho</Title>
            {items.length > 0 ? (
              <>
                <Items>
                  {items.map((item) => (
                    <Item key={item.id}>
                      <ItemImage src={item.foto} alt={item.nome} />
                      <ItemInfo>
                        <ItemTitle>{item.nome}</ItemTitle>
                        <ItemPrice>{formatPrice(item.preco)}</ItemPrice>
                      </ItemInfo>
                      <RemoveButton type="button" onClick={() => dispatch(removeItem(item.id))}>
                        <img src={lixeira} alt="Remover" />
                      </RemoveButton>
                    </Item>
                  ))}
                </Items>
                <TotalContainer>
                  <span>Valor total</span>
                  <span>{formatPrice(totalValue)}</span>
                </TotalContainer>
                <PrimaryAction type="button" onClick={() => setStep('delivery')}>
                  Continuar com a entrega
                </PrimaryAction>
              </>
            ) : (
              <div style={{ textAlign: 'center', marginTop: '24px' }}>
                <SuccessText>Seu carrinho está vazio.</SuccessText>
              </div>
            )}
          </>
        )}

        {step === 'delivery' && (
          <>
            <Title>Entrega</Title>
            <DeliveryForm
              onSubmit={(e) => {
                e.preventDefault()
                setStep('payment')
              }}
            >
              <Field>
                <label htmlFor="receiver">Quem irá receber</label>
                <input id="receiver" type="text" value={receiver} onChange={(e) => setReceiver(e.target.value)} required />
              </Field>
              <Field>
                <label htmlFor="address">Endereço</label>
                <input id="address" type="text" value={address} onChange={(e) => setAddress(e.target.value)} required />
              </Field>
              <Field>
                <label htmlFor="city">Cidade</label>
                <input
                  id="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(onlyLetters(e.target.value))}
                  pattern="[A-Za-zÀ-ÿ\s]+"
                  title="Digite apenas letras"
                  required
                />
              </Field>
              <TwoColumns>
                <Field>
                  <label htmlFor="cep">CEP</label>
                  <input
                    id="cep"
                    type="text"
                    value={cep}
                    onChange={(e) => setCep(onlyNumbers(e.target.value).slice(0, 8))}
                    inputMode="numeric"
                    pattern="[0-9]{8}"
                    minLength={8}
                    maxLength={8}
                    required
                  />
                </Field>
                <Field>
                  <label htmlFor="number">Número</label>
                  <input
                    id="number"
                    type="text"
                    value={number}
                    onChange={(e) => setNumber(onlyNumbers(e.target.value))}
                    inputMode="numeric"
                    pattern="[0-9]+"
                    required
                  />
                </Field>
              </TwoColumns>
              <Field>
                <label htmlFor="complement">Complemento</label>
                <input id="complement" type="text" value={complement} onChange={(e) => setComplement(e.target.value)} />
              </Field>
              <Actions>
                <PrimaryAction type="submit">Continuar com o pagamento</PrimaryAction>
                <SecondaryAction type="button" onClick={() => setStep('cart')}>
                  Voltar para o carrinho
                </SecondaryAction>
              </Actions>
            </DeliveryForm>
          </>
        )}

        {step === 'payment' && (
          <>
            <Title>Pagamento - Valor a pagar {formatPrice(totalValue)}</Title>
            <DeliveryForm onSubmit={handleFinish}>
              <Field>
                <label htmlFor="cardName">Nome no cartão</label>
                <input
                  id="cardName"
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(onlyLetters(e.target.value).slice(0, 30))}
                  pattern="[A-Za-zÀ-ÿ\s]{3,30}"
                  minLength={3}
                  maxLength={30}
                  title="Digite entre 3 e 30 letras"
                  required
                />
              </Field>
              <PaymentRowCvv>
                <Field>
                  <label htmlFor="cardNumber">Número do cartão</label>
                  <input
                    id="cardNumber"
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(onlyNumbers(e.target.value).slice(0, 16))}
                    inputMode="numeric"
                    pattern="[0-9]{16}"
                    minLength={16}
                    maxLength={16}
                    required
                  />
                </Field>
                <Field>
                  <label htmlFor="cvv">CVV</label>
                  <input
                    id="cvv"
                    type="text"
                    value={cvv}
                    onChange={(e) => setCvv(onlyNumbers(e.target.value).slice(0, 3))}
                    inputMode="numeric"
                    pattern="[0-9]{3}"
                    minLength={3}
                    maxLength={3}
                    required
                  />
                </Field>
              </PaymentRowCvv>
              <TwoColumns>
                <Field>
                  <label htmlFor="expiresMonth">Mês de vencimento</label>
                  <input
                    id="expiresMonth"
                    type="text"
                    value={expiresMonth}
                    onChange={(e) => setExpiresMonth(onlyNumbers(e.target.value).slice(0, 2))}
                    inputMode="numeric"
                    pattern="[0-9]{2}"
                    minLength={2}
                    maxLength={2}
                    required
                  />
                </Field>
                <Field>
                  <label htmlFor="expiresYear">Ano de vencimento</label>
                  <input
                    id="expiresYear"
                    type="text"
                    value={expiresYear}
                    onChange={(e) => setExpiresYear(onlyNumbers(e.target.value).slice(0, 4))}
                    inputMode="numeric"
                    pattern="[0-9]{4}"
                    minLength={4}
                    maxLength={4}
                    required
                  />
                </Field>
              </TwoColumns>
              {requestError && <SuccessText>{requestError}</SuccessText>}
              <Actions>
                <PrimaryAction type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Finalizando...' : 'Finalizar pagamento'}
                </PrimaryAction>
                <SecondaryAction type="button" onClick={() => setStep('delivery')} disabled={isSubmitting}>
                  Voltar para a entrega
                </SecondaryAction>
              </Actions>
            </DeliveryForm>
          </>
        )}

        {step === 'success' && (
          <>
            <Title>Pedido realizado - {orderId}</Title>
            <SuccessText>
              Estamos felizes em informar que seu pedido já está em processo de preparação e, em breve, será entregue no endereço fornecido.
              <br />
              <br />
              Gostaríamos de ressaltar que nossos entregadores não estão autorizados a realizar cobranças extras.
              <br />
              <br />
              Lembre-se da importância de higienizar as mãos após o recebimento do pedido, garantindo assim sua segurança e bem-estar durante a refeição.
              <br />
              <br />
              Esperamos que desfrute de uma deliciosa e agradável experiência gastronômica. Bom apetite!
            </SuccessText>
            <PrimaryAction type="button" onClick={handleConclude}>
              Concluir
            </PrimaryAction>
          </>
        )}
      </Sidebar>
    </Overlay>
  )
}

export default Checkout