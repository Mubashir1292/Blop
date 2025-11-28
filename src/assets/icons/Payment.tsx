import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import Svg, { Path } from 'react-native-svg'

const Payment = () => {
  return (
      <Svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#27b40b" className="size-6">
        <Path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
      </Svg>
  )
}

export default Payment

const styles = StyleSheet.create({})
