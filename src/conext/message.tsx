import {createContext, useContext} from 'react';
const MessageContext = createContext(null);
export const useMessage = () => useContext(MessageContext);
export default MessageContext;
