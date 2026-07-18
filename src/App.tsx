import type { ComponentType } from "react";
import MainCard from "./components/MainCard";
import FlippingCardGame from "./components/FlippingCard";


const App = () => {
	return (
		<>
		<div className="App">
			<h1>Hello World</h1>
		</div>
		<FlippingCardGame />
			</>
	);
};

export default App;
