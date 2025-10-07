import { useEffect, useRef, useState } from 'react';
import './App.css';

function App() {
  const [tooted, setTooted] = useState([]);
  const idRef = useRef();
  const nameRef = useRef();
  const priceRef = useRef();
  const isActiveRef = useRef();
  const [isUsd, setUsd] = useState(false);
  const [pakiautomaadid, setPakiautomaadid] = useState([]);
  const [valitudAutomaat, setValitudAutomaat] = useState('');
  const [automaatInfo, setAutomaatInfo] = useState(null);
  const [prices, setPrices] = useState([]);
  const [chosenCountry, setChosenCountry] = useState("ee");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const startRef = useRef();
  const endRef = useRef();

  useEffect(() => {
    console.log('Fetching tooted from backend...');
    fetch("/tooted")
      .then(res => {
        console.log('Response status:', res.status);
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(json => {
        console.log('Received data:', json);
        setTooted(json);
      })
      .catch(error => {
        console.error('Error fetching tooted:', error);
        console.log('Make sure your backend server is running and the endpoint exists');
        setTooted([]);
      });

    // Fetch parcel machines
    fetch("/api/parcelmachine")
      .then(res => res.json())
      .then(json => setPakiautomaadid(json))
      .catch(error => console.error('Error fetching parcel machines:', error));
  }, []);

  // Separate useEffect for Nord Pool prices
  useEffect(() => {
    if (start !== "" && end !== "") {
      fetch(`/api/nordpool/${chosenCountry}/${start}/${end}`)
        .then(res => res.json())
        .then(json => {
          setPrices(json);
        })
        .catch(error => console.error('Error fetching Nord Pool prices:', error));
    }
  }, [chosenCountry, start, end]);

  function kustuta(index) {
    fetch("/tooted/kustuta/" + index)
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(json => setTooted(json))
      .catch(error => console.error('Error deleting item:', error));
  }

  function lisa() {
    fetch(`/tooted/lisa/${Number(idRef.current.value)}/${nameRef.current.value}/${Number(priceRef.current.value)}/${isActiveRef.current.checked}`)
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(json => setTooted(json))
      .catch(error => console.error('Error adding item:', error));
  }

  function dollariteks() {
    const kurss = 1.1;
    setUsd(true);
    fetch("/tooted/hind-dollaritesse/" + kurss)
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(json => setTooted(json))
      .catch(error => console.error('Error converting to dollars:', error));
  }

  function eurodeks() {
    const kurss = 0.9091;
    setUsd(false);
    fetch("/tooted/hind-dollaritesse/" + kurss)
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(json => setTooted(json))
      .catch(error => console.error('Error converting to euros:', error));
  }

  function vaataAutomaat() {
    if (!valitudAutomaat) {
      alert('Palun vali pakiautomaat!');
      return;
    }
    
    const automaat = pakiautomaadid.find(a => a.NAME === valitudAutomaat);
    if (automaat) {
      setAutomaatInfo(automaat);
      console.log('Valitud automaat:', automaat);
    }
  }

  function updateStart() {
    const startIso = new Date(startRef.current.value).toISOString();
    setStart(startIso);
  }

  function updateEnd() {
    const endIso = new Date(endRef.current.value).toISOString();
    setEnd(endIso);
  }

  return (
    <div className="App">
      <h2>Tooted (Products)</h2>
      <label>ID</label> <br />
      <input ref={idRef} type="number" /> <br />
      <label>name</label> <br />
      <input ref={nameRef} type="text" /> <br />
      <label>price</label> <br />
      <input ref={priceRef} type="number" /> <br />
      <label>isActive</label> <br />
      <input ref={isActiveRef} type="checkbox" /> <br />
      <button onClick={() => lisa()}>Lisa</button>
      {tooted.map((toode, index) => 
        <div key={index}>
          <div>{toode.id}</div>
          <div>{toode.name}</div>
          <div>{toode.price.toFixed(2)}</div>
          <button onClick={() => kustuta(index)}>x</button>
        </div>)}
      {isUsd === false && <button onClick={() => dollariteks()}>Muuda dollariteks</button>}
      {isUsd === true && <button onClick={() => eurodeks()}>Muuda eurodeks</button>}
      
      <hr />
      <h2>Pakiautomaadid (Parcel Machines)</h2>
      <select value={valitudAutomaat} onChange={(e) => setValitudAutomaat(e.target.value)}>
        <option value="">Vali pakiautomaat...</option>
        {pakiautomaadid.map((automaat, index) => 
          <option key={index} value={automaat.NAME}>
            {automaat.NAME}
          </option>
        )}
      </select>
      <br /><br />
      <button onClick={vaataAutomaat} disabled={!valitudAutomaat}>
        Vaata automaati
      </button>
      
      {automaatInfo && (
        <div style={{marginTop: '20px', padding: '10px', border: '1px solid #ccc', borderRadius: '5px'}}>
          <h3>Automaadi info:</h3>
          <p><strong>Nimi:</strong> {automaatInfo.NAME}</p>
          {automaatInfo.A1_NAME && <p><strong>Aadress:</strong> {automaatInfo.A1_NAME}</p>}
          {automaatInfo.A2_NAME && <p><strong>Linn:</strong> {automaatInfo.A2_NAME}</p>}
          {automaatInfo.A3_NAME && <p><strong>Maakond:</strong> {automaatInfo.A3_NAME}</p>}
          {automaatInfo.ZIP && <p><strong>Postiindeks:</strong> {automaatInfo.ZIP}</p>}
          {automaatInfo.X_COORDINATE && automaatInfo.Y_COORDINATE && (
            <p><strong>Koordinaadid:</strong> {automaatInfo.Y_COORDINATE}, {automaatInfo.X_COORDINATE}</p>
          )}
          {automaatInfo.comment_est && <p><strong>Kommentaar:</strong> {automaatInfo.comment_est}</p>}
        </div>
      )}
      
      <hr />
      <h2>Nord Pool elektrihind (Electricity Prices)</h2>
      <div style={{marginTop: '20px'}}>
        <div style={{marginBottom: '20px'}}>
          <h3>Vali riik (Choose Country):</h3>
          <button 
            onClick={() => setChosenCountry("fi")}
            style={{
              margin: '5px',
              padding: '10px 15px',
              backgroundColor: chosenCountry === "fi" ? '#04AA6D' : '#f0f0f0',
              color: chosenCountry === "fi" ? 'white' : 'black',
              border: '1px solid #ddd',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Soome
          </button>
          <button 
            onClick={() => setChosenCountry("ee")}
            style={{
              margin: '5px',
              padding: '10px 15px',
              backgroundColor: chosenCountry === "ee" ? '#04AA6D' : '#f0f0f0',
              color: chosenCountry === "ee" ? 'white' : 'black',
              border: '1px solid #ddd',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Eesti
          </button>
          <button 
            onClick={() => setChosenCountry("lv")}
            style={{
              margin: '5px',
              padding: '10px 15px',
              backgroundColor: chosenCountry === "lv" ? '#04AA6D' : '#f0f0f0',
              color: chosenCountry === "lv" ? 'white' : 'black',
              border: '1px solid #ddd',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Läti
          </button>
          <button 
            onClick={() => setChosenCountry("lt")}
            style={{
              margin: '5px',
              padding: '10px 15px',
              backgroundColor: chosenCountry === "lt" ? '#04AA6D' : '#f0f0f0',
              color: chosenCountry === "lt" ? 'white' : 'black',
              border: '1px solid #ddd',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Leedu
          </button>
        </div>
        
        <div style={{marginBottom: '20px'}}>
          <h3>Vali ajavahemik (Choose Time Range):</h3>
          <label style={{marginRight: '10px'}}>
            Algus (Start): 
            <input 
              ref={startRef} 
              onChange={updateStart} 
              type="datetime-local" 
              style={{marginLeft: '5px', padding: '5px'}}
            />
          </label>
          <label>
            Lõpp (End): 
            <input 
              ref={endRef} 
              onChange={updateEnd} 
              type="datetime-local" 
              style={{marginLeft: '5px', padding: '5px'}}
            />
          </label>
        </div>

        {prices.length > 0 && (
          <div>
            <h3>Hinnad riigis: {chosenCountry.toUpperCase()}</h3>
            <table style={{border: '1px solid #ddd', borderCollapse: 'collapse', width: '100%', marginBottom: '20px'}}>
              <thead>
                <tr>
                  <th style={{border: '1px solid #ddd', padding: '12px', backgroundColor: '#04AA6D', color: 'white'}}>Ajatempel</th>
                  <th style={{border: '1px solid #ddd', padding: '12px', backgroundColor: '#04AA6D', color: 'white'}}>Hind</th>
                </tr>
              </thead>
              <tbody>
                {prices.map(data => 
                <tr key={data.timestamp}>
                  <td style={{border: '1px solid #ddd', padding: '8px'}}>{new Date(data.timestamp * 1000).toISOString()}</td>
                  <td style={{border: '1px solid #ddd', padding: '8px'}}>{data.price}</td>
                </tr>)}
              </tbody>
            </table>
          </div>
        )}
        
        {start !== "" && end !== "" && prices.length === 0 && (
          <p>Загрузка данных...</p>
        )}
        
        {start === "" || end === "" ? (
          <p>Пожалуйста, выберите начальную и конечную дату для просмотра цен.</p>
        ) : null}
      </div>
    </div>
  );
} 

export default App;