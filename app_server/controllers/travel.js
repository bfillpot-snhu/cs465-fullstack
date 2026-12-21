const localAddress = (address) => {
  if (!address || address === '::' || address === '0.0.0.0') return '127.0.0.1';
  return address.includes(':') ? '[' + address + ']' : address;
};

exports.travel = async (req, res, next) => {
  try {
    const local = req.socket.address();
    const origin = process.env.TRAVLR_API_ORIGIN || 'http://' + localAddress(local.address) + ':' + local.port;
    const response = await fetch(new URL('/api/trips', origin), {
      headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(7000)
    });
    if (!response.ok) {
      const error = new Error('Trip information is temporarily unavailable.');
      error.status = 502;
      return next(error);
    }
    const trips = await response.json();
    return res.render('travel', { title: 'Travlr Getaways', trips, layout: false });
  } catch (error) {
    return next(error);
  }
};
