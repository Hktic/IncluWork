import { useNavigate } from 'react-router';

function EnterWithoutAcc() {
    const navigate = useNavigate();

    return (
        <button
            type="button"
            onClick={() => {
                localStorage.removeItem('user');
                navigate('/feed');
            }}
        >
            Nastavi bez racuna
        </button>
    );
}

export default EnterWithoutAcc;