import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

 

const AuthContext = createContext(null);

async function hashearPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const buffer = await crypto.subtle.digest('SHA-256', data);
  const array = Array.from(new Uint8Array(buffer));
  return array.map((b) => b.toString(16).padStart(2, '0')).join('');
}

const VALOR_REGISTRAR = ({ nombre, email, passwordHash }) => ({ nombre, email, passwordHash, fechaRegistro: new Date().toISOString() });

export function AuthProvider({ children }) {
  const [usuarios, setUsuarios] = useLocalStorage('biblioteca_usuarios', {});
  const [emailSesion, setEmailSesion] = useLocalStorage('biblioteca_sesion_actual', null);

  const usuarioActual = useMemo(
    () => (emailSesion ? usuarios[emailSesion.toLowerCase()] || null : null),
    [usuarios, emailSesion]
  );

  const registrar = useCallback(
    async (nombre, email, password) => {
      const emailNormalizado = email.trim().toLowerCase();
      const nombreLimpio = nombre.trim();

      if (!nombreLimpio) throw new Error('El nombre es obligatorio.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) throw new Error('El email no es válido.');
      if (password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
      if (usuarios[emailNormalizado]) throw new Error('Ya existe una cuenta con ese email.');

      const passwordHash = await hashearPassword(password);

      setUsuarios((prev) => ({
        ...prev,
        [emailNormalizado]: VALOR_REGISTRAR({ nombre: nombreLimpio, email: emailNormalizado, passwordHash }),
      }));
      setEmailSesion(emailNormalizado);
      return { nombre: nombreLimpio, email: emailNormalizado };
    },
    [usuarios, setUsuarios, setEmailSesion]
  );

  const iniciarSesion = useCallback(
    async (email, password) => {
      const emailNormalizado = email.trim().toLowerCase();
      const usuario = usuarios[emailNormalizado];
      if (!usuario) throw new Error('No existe una cuenta con ese email.');
      const passwordHash = await hashearPassword(password);
      if (passwordHash !== usuario.passwordHash) throw new Error('Contraseña incorrecta.');
      setEmailSesion(emailNormalizado);
      return { nombre: usuario.nombre, email: emailNormalizado };
    },
    [usuarios, setEmailSesion]
  );

  const cerrarSesion = useCallback(() => {
    setEmailSesion(null);
  }, [setEmailSesion]);

  return (
    <AuthContext.Provider
      value={{
        usuarioActual,
        sesionIniciada: !!usuarioActual,
        registrar,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  return contexto;
}