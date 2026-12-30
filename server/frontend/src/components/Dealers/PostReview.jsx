import React, { useCallback, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import "./Dealers.css";
import "../assets/style.css";
import Header from '../Header/Header';
import { submitAuth } from '../../auth';


const PostReview = () => {
  const [dealer, setDealer] = useState({});
  const [review, setReview] = useState("");
  const [model, setModel] = useState();
  const [year, setYear] = useState("");
  const [date, setDate] = useState("");
  const [carmodels, setCarmodels] = useState([]);

  let params = useParams();
  let id =params.id;
  let dealer_url = `/djangoapp/dealer/${id}`;
  let carmodels_url = '/djangoapp/get_cars';

  const postreview = async ()=>{
    if (!model || !review.trim() || !date || !year) {
      alert("All details are mandatory")
      return;
    }

    try {
      await submitAuth('add_review', { dealership: id, review, purchase_date: date, car_id: model });
      window.location.assign('/dealer/' + id);
    } catch (error) {
      alert(error.message);
    }

  }
  const get_dealer = useCallback(async ()=>{
    const res = await fetch(dealer_url, {
      method: "GET"
    });
    const retobj = await res.json();
    
    if(retobj.status === 200) {
      let dealerobjs = Array.from(retobj.dealer)
      if(dealerobjs.length > 0)
        setDealer(dealerobjs[0])
    }
  }, [dealer_url]);

  const get_cars = useCallback(async ()=>{
    const res = await fetch(carmodels_url, {
      method: "GET"
    });
    const retobj = await res.json();
    
    let carmodelsarr = Array.from(retobj.CarModels)
    setCarmodels(carmodelsarr)
  }, [carmodels_url]);
  useEffect(() => {
    get_dealer();
    get_cars();
  }, [get_dealer, get_cars]);


  return (
    <div>
      <Header/>
      <div  style={{margin:"5%"}}>
      <h1>Post Review</h1>
      <h2>{dealer.full_name}</h2>
      <label htmlFor="review">Review</label>
      <textarea id='review' cols='50' rows='7' onChange={(e) => setReview(e.target.value)}></textarea>
      <div className='input_field'>
      Purchase Date <input type="date" onChange={(e) => setDate(e.target.value)}/>
      </div>
      <div className='input_field'>
      Car Make 
      <select name="cars" id="cars" value={model || ''} onChange={(e) => {
        const selected = carmodels.find(car => String(car.id) === e.target.value);
        setModel(e.target.value);
        setYear(selected?.CarYear || '');
      }}>
      <option value="" disabled>Choose Car Make and Model</option>
      {carmodels.map(carmodel => (
          <option key={carmodel.id} value={carmodel.id}>{carmodel.CarMake} {carmodel.CarModel} ({carmodel.CarYear})</option>
      ))}
      </select>        
      </div >

      <div className='input_field'>
      Car Year <input type="number" value={year} readOnly />
      </div>

      <div>
      <button className='postreview' onClick={postreview}>Post Review</button>
      </div>
    </div>
    </div>
  )
}
export default PostReview
