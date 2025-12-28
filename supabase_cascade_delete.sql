-- Add ON DELETE CASCADE to order_items to allow deleting an order and its items in one go
ALTER TABLE public.order_items
DROP CONSTRAINT IF EXISTS order_items_order_id_fkey,
ADD CONSTRAINT order_items_order_id_fkey
    FOREIGN KEY (order_id)
    REFERENCES public.orders(id)
    ON DELETE CASCADE;

-- Verify the change
SELECT constraint_name, delete_rule 
FROM information_schema.referential_constraints 
WHERE constraint_name = 'order_items_order_id_fkey';
