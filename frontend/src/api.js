const defaultApiBase = process.env.NODE_ENV === 'development'
    ? 'http://localhost:8080'
    : 'https://authentication-system-phi-six.vercel.app';

const apiBase = (process.env.REACT_APP_API_URL || defaultApiBase).replace(/\/+$/, '');

export default apiBase;
