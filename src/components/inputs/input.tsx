
type InputProps = {
    name: string;
    placeholder: string;
    type: string;
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const Input = ({ name, placeholder, type, value, onChange }: InputProps) => {
    return (
        <input 
            type={type} 
            name={name} 
            placeholder={placeholder} 
            value={value}
            onChange={onChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        />
    )
}

export default Input;