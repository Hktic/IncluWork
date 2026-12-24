import { useNavigate } from 'react-router';

function EnterWithoutAcc(){
    const navigate = useNavigate();
    return(
         <button type = "submit" onClick = {()=> navigate('/feed')}> Nastavi bez računa </button>
    );
}

export default EnterWithoutAcc;