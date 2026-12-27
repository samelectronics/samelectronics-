'use client';
import { useEffect, useState } from 'react';

export default function Boom() {
  const [go, setGo] = useState(false);
  useEffect(() => { setGo(true); }, []);
  if (go) throw new Error('Error preview: this page crashed on purpose to show the error screen.');
  return null;
}
