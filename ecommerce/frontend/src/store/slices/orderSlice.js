import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const authHeader = (getState) => ({
  headers: { Authorization: `Bearer ${getState().auth.userInfo.token}` },
});

export const createOrder = createAsyncThunk('order/create', async (order, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.post('/api/orders', order, authHeader(getState));
    return data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
});

export const fetchOrderById = createAsyncThunk('order/fetchById', async (id, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.get(`/api/orders/${id}`, authHeader(getState));
    return data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
});

export const payOrder = createAsyncThunk('order/pay', async ({ orderId, paymentResult }, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.put(`/api/orders/${orderId}/pay`, paymentResult, authHeader(getState));
    return data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
});

export const deliverOrder = createAsyncThunk('order/deliver', async (orderId, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.put(`/api/orders/${orderId}/deliver`, {}, authHeader(getState));
    return data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
});

export const fetchMyOrders = createAsyncThunk('order/myOrders', async (_, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.get('/api/orders/myorders', authHeader(getState));
    return data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
});

export const fetchAllOrders = createAsyncThunk('order/allOrders', async (_, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.get('/api/orders', authHeader(getState));
    return data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
});

export const submitPaymentReference = createAsyncThunk('order/submitPayment', async ({ orderId, reference }, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.put(`/api/orders/${orderId}/submitpayment`, { reference }, authHeader(getState));
    return data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
});

export const confirmPayment = createAsyncThunk('order/confirmPayment', async (orderId, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.put(`/api/orders/${orderId}/confirmpayment`, {}, authHeader(getState));
    return data;
  } catch (err) { return rejectWithValue(err.response?.data?.message || err.message); }
});

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    order: null,
    orders: [],
    myOrders: [],
    loading: false,
    error: null,
    success: false,
  },
  reducers: {
    resetOrder(state) { state.order = null; state.success = false; state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (s) => { s.loading = true; })
      .addCase(createOrder.fulfilled, (s, a) => { s.loading = false; s.success = true; s.order = a.payload; })
      .addCase(createOrder.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(fetchOrderById.pending, (s) => { s.loading = true; })
      .addCase(fetchOrderById.fulfilled, (s, a) => { s.loading = false; s.order = a.payload; })
      .addCase(fetchOrderById.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(payOrder.fulfilled, (s, a) => { s.order = a.payload; })
      .addCase(deliverOrder.fulfilled, (s, a) => { s.order = a.payload; })
      .addCase(fetchMyOrders.pending, (s) => { s.loading = true; })
      .addCase(fetchMyOrders.fulfilled, (s, a) => { s.loading = false; s.myOrders = a.payload; })
      .addCase(fetchMyOrders.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(fetchAllOrders.pending, (s) => { s.loading = true; })
      .addCase(fetchAllOrders.fulfilled, (s, a) => { s.loading = false; s.orders = a.payload; })
      .addCase(fetchAllOrders.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(submitPaymentReference.fulfilled, (s, a) => { s.order = a.payload; })
      .addCase(confirmPayment.fulfilled, (s, a) => { s.order = a.payload; });
  },
});

export const { resetOrder } = orderSlice.actions;
export default orderSlice.reducer;
