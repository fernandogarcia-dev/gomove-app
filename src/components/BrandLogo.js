import React from 'react';
import { Image, StyleSheet } from 'react-native';

const LOGOS = {
  default: require('../../assets/brand/logotipo.png'),
  mark: require('../../assets/brand/logomarca.png')
};

const ASPECTS = {
  default: 1456 / 366,
  mark: 348 / 366
};

export function BrandLogo({ width = 220, variant = 'default', style }) {
  const aspect = ASPECTS[variant] || ASPECTS.default;
  const height = width / aspect;
  const source = LOGOS[variant] || LOGOS.default;

  return (
    <Image
      source={source}
      style={[styles.logo, { width, height }, style]}
      resizeMode="contain"
      accessibilityLabel="GoMove"
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    alignSelf: 'center'
  }
});
