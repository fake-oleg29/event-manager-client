interface ButtonProps {
    text: string;
    onClick?: () => void;
}

export const Button = ({ text, onClick = () => {} }: ButtonProps)=>{
    return (
        <button onClick={onClick} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            {text}
        </button>
    )
}