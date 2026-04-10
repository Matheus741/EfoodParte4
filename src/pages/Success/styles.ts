import styled from 'styled-components'

export const Container = styled.main`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff8f2;
  padding: 24px;
`

export const Card = styled.section`
  width: 100%;
  max-width: 800px;
  background-color: #e66767;
  padding: 32px;
`

export const Title = styled.h1`
  color: #ffebd9;
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 16px;
`

export const Text = styled.p`
  color: #ffebd9;
  font-size: 14px;
  line-height: 22px;
  margin-bottom: 24px;
`

export const Button = styled.button`
  width: 100%;
  height: 24px;
  background-color: #ffebd9;
  color: #e66767;
  border: none;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
`