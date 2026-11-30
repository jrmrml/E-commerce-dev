export default function CheckoutSteps({ step }) {
  // step prop: 1=Shipping, 2=Payment, 3=Place Order
  const steps = ['Shipping', 'Payment', 'Place Order'];
  return (
    <div className="flex items-center justify-center mb-8">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            i + 1 <= step
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-500'
          }`}>
            <span className="w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs font-bold border-current">
              {i + 1 < step ? '✓' : i + 1}
            </span>
            <span className="hidden sm:inline">{s}</span>
          </div>
          {i < steps.length - 1 && (
            <div className={`w-8 h-0.5 ${i + 1 < step ? 'bg-blue-600' : 'bg-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  );
}
